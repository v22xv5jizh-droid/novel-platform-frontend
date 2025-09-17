import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  BookOpenIcon, 
  UserGroupIcon, 
  SparklesIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import axios from 'axios';

const HomePage = () => {
  const { isAuthenticated, user } = useAuth();
  const [novels, setNovels] = useState([]);
  const [userProgress, setUserProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 獲取小說列表
        const novelsResponse = await axios.get('/api/novels');
        setNovels(novelsResponse.data);

        // 如果用戶已登入，獲取閱讀進度
        if (isAuthenticated) {
          try {
            const progressResponse = await axios.get('/api/users/me/progress');
            setUserProgress(progressResponse.data);
          } catch (error) {
            console.error('Failed to fetch user progress:', error);
          }
        }
      } catch (error) {
        console.error('Failed to fetch novels:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated]);

  const getLastReadNovel = () => {
    if (!userProgress.length) return null;
    
    const lastProgress = userProgress.reduce((latest, current) => {
      return new Date(current.last_read_at) > new Date(latest.last_read_at) 
        ? current 
        : latest;
    });
    
    return novels.find(novel => novel.id === lastProgress.novel_id);
  };

  const lastReadNovel = getLastReadNovel();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="text-center py-16 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg mb-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            線上互動小說閱讀平台
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            沉浸式閱讀體驗，多線敘事，角色資訊整合
          </p>
          <p className="text-lg text-muted-foreground mb-8">
            參考《Fate/stay night》的架構，為您帶來前所未有的互動式文字閱讀體驗
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated && lastReadNovel ? (
              <Button size="lg" asChild>
                <Link to={`/novels/${lastReadNovel.id}`}>
                  <BookOpenIcon className="w-5 h-5 mr-2" />
                  繼續閱讀：{lastReadNovel.title}
                </Link>
              </Button>
            ) : (
              <Button size="lg" asChild>
                <Link to="/novels">
                  <BookOpenIcon className="w-5 h-5 mr-2" />
                  開始閱讀
                </Link>
              </Button>
            )}
            
            {!isAuthenticated && (
              <Button variant="outline" size="lg" asChild>
                <Link to="/register">
                  <UserGroupIcon className="w-5 h-5 mr-2" />
                  立即註冊
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold text-center mb-8">平台特色</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BookOpenIcon className="w-6 h-6 mr-2 text-primary" />
                多線敘事
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                支援分章節顯示、分支劇情，讓您體驗不同的故事走向
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <UserGroupIcon className="w-6 h-6 mr-2 text-primary" />
                角色資訊
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                完整的角色資料庫，深入了解每個角色的背景故事
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <SparklesIcon className="w-6 h-6 mr-2 text-primary" />
                沉浸體驗
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                深色/淺色模式切換，字體大小調整，打造個人化閱讀環境
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Latest Novels Section */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold">熱門小說</h2>
          <Button variant="outline" asChild>
            <Link to="/novels">
              查看全部
              <ArrowRightIcon className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
        
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-4 bg-muted rounded w-full mb-2"></div>
                  <div className="h-4 bg-muted rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {novels.slice(0, 3).map((novel) => (
              <Card key={novel.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle>{novel.title}</CardTitle>
                  <CardDescription>作者：{novel.author}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                    {novel.description}
                  </p>
                  <Button asChild className="w-full">
                    <Link to={`/novels/${novel.id}`}>
                      開始閱讀
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* User Progress Section */}
      {isAuthenticated && userProgress.length > 0 && (
        <section>
          <h2 className="text-3xl font-bold mb-6">我的閱讀進度</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userProgress.slice(0, 3).map((progress) => {
              const novel = novels.find(n => n.id === progress.novel_id);
              if (!novel) return null;
              
              return (
                <Card key={progress.id}>
                  <CardHeader>
                    <CardTitle>{novel.title}</CardTitle>
                    <CardDescription>
                      最後閱讀：{new Date(progress.last_read_at).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span>閱讀進度</span>
                        <span>{Math.round(progress.read_percentage)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${progress.read_percentage}%` }}
                        ></div>
                      </div>
                    </div>
                    <Button asChild className="w-full">
                      <Link to={`/novels/${novel.id}`}>
                        繼續閱讀
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;

